class DamageCalculator {
    constructor() {
        this.depreciationRates = [
            { maxAge: 0.5, rate: 5 },    // 0-6 months
            { maxAge: 1, rate: 10 },     // 6 months - 1 year
            { maxAge: 2, rate: 20 },     // 1-2 years
            { maxAge: 3, rate: 30 },     // 2-3 years
            { maxAge: 4, rate: 40 },     // 3-4 years
            { maxAge: 5, rate: 50 },     // 4-5 years
            { maxAge: 100, rate: 60 }    // > 5 years
        ];
    }

    /**
     * Calculate depreciation on a part based on vehicle age
     * @param {Number} partPrice - Original part price
     * @param {Number} vehicleAgeInYears - Age in years
     * @param {Boolean} isZeroDep - Zero depreciation flag
     * @returns {Number} Depreciation amount
     */
    calculateDepreciation(partPrice, vehicleAgeInYears, isZeroDep = false) {
        if (isZeroDep) return 0;
        const rateObj = this.depreciationRates.find(r => vehicleAgeInYears <= r.maxAge);
        const rate = rateObj ? rateObj.rate : 60;
        return (partPrice * rate) / 100;
    }

    /**
     * Calculate total cost for a single part (including depreciation, labour, paint, GST)
     * @param {Object} part - Part object with unitPrice, labourCost, paintCost, gst
     * @param {Number} vehicleAgeInYears - Age of vehicle in years
     * @param {Boolean} isZeroDep - Zero depreciation flag
     * @param {Number} paintDepreciationRate - Depreciation rate for paint (0-100%)
     * @returns {Object} Part with calculated totals
     */
    calculatePartTotal(part, vehicleAgeInYears = 0, isZeroDep = false, paintDepreciationRate = 0) {
        if (!part || !part.unitPrice) {
            throw new Error('Part object must have unitPrice');
        }

        // 1. Calculate Part Depreciation
        const depreciationAmount = this.calculateDepreciation(part.unitPrice, vehicleAgeInYears, isZeroDep);
        const netPartPrice = part.unitPrice - depreciationAmount;

        // 2. Calculate Paint Depreciation (if any)
        const paintDepreciation = (part.paintCost * paintDepreciationRate) / 100;
        const netPaintCost = part.paintCost - paintDepreciation;

        // 3. Calculate Labour Cost (no depreciation on labour)
        const labourCost = part.labourCost || 0;

        // 4. Calculate GST on (net part price + labour + net paint)
        // GST is applied on the final taxable value
        const gstableAmount = netPartPrice + labourCost + netPaintCost;
        const gstRate = (part.gst && part.gst.rate) ? part.gst.rate : 28;
        const gstAmount = (gstableAmount * gstRate) / 100;

        // 5. Total Cost = Net Part + Labour + Net Paint + GST
        const totalCost = netPartPrice + labourCost + netPaintCost + gstAmount;

        // Debugging NaN Source
        if (isNaN(totalCost)) {
            console.error('!!! NaN DETECTED IN CALCULATION !!!');
            console.error('Part:', JSON.stringify(part));
            console.error('netPartPrice:', netPartPrice, 'from', part.unitPrice);
            console.error('labourCost:', labourCost);
            console.error('netPaintCost:', netPaintCost, 'from', part.paintCost);
            console.error('gstAmount:', gstAmount, 'from rate', gstRate);
        }

        return {
            ...part,
            depreciationAmount: parseFloat(depreciationAmount.toFixed(2)),
            netPartPrice: parseFloat(netPartPrice.toFixed(2)),
            paintDepreciation: parseFloat(paintDepreciation.toFixed(2)),
            netPaintCost: parseFloat(netPaintCost.toFixed(2)),
            gst: {
                rate: gstRate,
                amount: parseFloat(gstAmount.toFixed(2))
            },
            totalCost: parseFloat(totalCost.toFixed(2))
        };
    }

    /**
     * Recalculate ALL claim totals from parts
     * @param {Object} claim - Claim object with surveyorAssessment
     * @returns {Object} Updated cost breakdown and grand total
     */
    recalculateClaimTotals(claim) {
        let partsTotal = 0;
        let labourTotal = 0;
        let paintTotal = 0;
        let gstTotal = 0;
        let subtotal = 0;

        // Sum up all parts
        if (claim.surveyorAssessment && claim.surveyorAssessment.partsReplaced && Array.isArray(claim.surveyorAssessment.partsReplaced)) {
            claim.surveyorAssessment.partsReplaced.forEach(part => {
                const uPrice = part.netPartPrice || part.unitPrice || 0;
                const lCost = part.labourCost || 0;
                const pCost = part.netPaintCost || part.paintCost || 0;
                const gAmt = (part.gst && part.gst.amount) ? part.gst.amount : 0;
                // part.totalCost might be missing if it's a raw object? 
                const tCost = (part.totalCost !== undefined) ? part.totalCost : (uPrice + lCost + pCost + gAmt);

                console.log(`Part Loop: uPrice=${uPrice}, lCost=${lCost}, pCost=${pCost}, gAmt=${gAmt}, tCost=${tCost}`);

                partsTotal += uPrice;
                labourTotal += lCost;
                paintTotal += pCost;
                gstTotal += gAmt;
                subtotal += tCost;
            });
        }

        // Add professional fees (surveyor assessment fees)
        const professionalFees = (claim.surveyorAssessment && claim.surveyorAssessment.fees && claim.surveyorAssessment.fees.subtotal)
            ? claim.surveyorAssessment.fees.subtotal
            : 0;

        // Grand total = subtotal + professional fees
        const netPayable = subtotal + professionalFees;

        console.log(`Recalculate: subtotal=${subtotal}, fees=${professionalFees}, grand=${netPayable}`);

        return {
            costBreakdown: {
                partsTotal: parseFloat(partsTotal.toFixed(2)),
                labourTotal: parseFloat(labourTotal.toFixed(2)),
                paintTotal: parseFloat(paintTotal.toFixed(2)),
                gstTotal: parseFloat(gstTotal.toFixed(2)),
                subtotal: parseFloat(subtotal.toFixed(2))
            },
            grandTotal: {
                netPayable: parseFloat(netPayable.toFixed(2))
            }
        };
    }

    /**
     * Add a part to claim and recalculate totals
     * @param {Object} claim - Claim object
     * @param {Object} newPart - New part to add
     * @param {Number} vehicleAge - Vehicle age in years (for depreciation)
     * @returns {Object} Updated claim with new part and recalculated totals
     */
    addPartToClaim(claim, newPart, vehicleAge = 0) {
        // Initialize surveyorAssessment if not present
        if (!claim.surveyorAssessment) {
            claim.surveyorAssessment = {
                partsReplaced: [],
                fees: { subtotal: 0 }
            };
        }

        if (!claim.surveyorAssessment.partsReplaced) {
            claim.surveyorAssessment.partsReplaced = [];
        }

        // Calculate part totals
        const calculatedPart = this.calculatePartTotal(newPart, vehicleAge);

        // Add to parts array
        claim.surveyorAssessment.partsReplaced.push(calculatedPart);

        // Recalculate all totals
        const totals = this.recalculateClaimTotals(claim);
        claim.surveyorAssessment.costBreakdown = totals.costBreakdown;
        claim.surveyorAssessment.grandTotal = totals.grandTotal;

        return claim;
    }
}

module.exports = new DamageCalculator();

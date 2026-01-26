const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

const testFlow = async () => {
    try {
        console.log('--- STARTING COMPREHENSIVE TEST FLOW ---');

        // 1. Register a new user (Customer)
        const randomNum = Math.floor(Math.random() * 10000);
        const userPayload = {
            firstName: 'Sanity',
            lastName: 'Tester',
            email: `sanity${randomNum}@examplee.com`,
            password: 'password123',
            type: 'customer'
        };

        console.log(`1. Registering user: ${userPayload.email}...`);
        const registerRes = await axios.post(`${API_URL}/users`, userPayload);
        const token = registerRes.data.token;
        const userId = registerRes.data._id;
        console.log('   SUCCESS! User ID:', userId);

        const authHeaders = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 2. Masters API - Create a Tax Setting
        console.log('2. Creating Master (Tax Setting)...');
        await axios.post(`${API_URL}/masters`, {
            type: 'TAX_SETTINGS',
            code: 'GST_AUTO',
            name: 'Auto GST',
            value: 18,
            description: 'Standard GST for Auto'
        }, authHeaders);
        console.log('   SUCCESS!');

        // 3. Policies API - Create a Policy
        console.log('3. Creating Policy Catalog entry...');
        const policyRes = await axios.post(`${API_URL}/policies`, {
            policyId: `POL-AUTO-${randomNum}`,
            title: 'Auto Shield Plus',
            category: 'auto',
            variants: [
                { name: 'Silver', sumAssured: 300000, premium: 5000 },
                { name: 'Gold', sumAssured: 500000, premium: 8000 }
            ]
        }, authHeaders);
        const policyId = policyRes.data._id;
        console.log('   SUCCESS! Policy ID:', policyId);

        // 4. Insurances API - Issue Policy (Contract)
        console.log('4. Issuing Insurance Contract...');
        const insuranceRes = await axios.post(`${API_URL}/insurances`, {
            insuranceId: `INS-${randomNum}`,
            customerId: userId,
            policyId: policyId,
            variantName: 'Gold',
            startDate: new Date(),
            endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
        }, authHeaders);
        const insuranceContractId = insuranceRes.data._id;
        console.log('   SUCCESS! Insurance ID:', insuranceContractId);

        // 5. Transactions API - Log Payment
        console.log('5. Logging Premium Transaction...');
        await axios.post(`${API_URL}/transactions`, {
            transactionId: `TXN-${randomNum}`,
            customerId: userId,
            insuranceId: insuranceContractId,
            amount: 8000,
            method: 'upi',
            purpose: 'premium_payment'
        }, authHeaders);
        console.log('   SUCCESS!');

        // 6. Templates API - Create Email Template
        console.log('6. Creating Email Template...');
        await axios.post(`${API_URL}/templates`, {
            code: 'CLAIM_SETTLED',
            name: 'Claim Settled Template',
            category: 'claim',
            subject: 'Your claim has been settled',
            body: '<h1>Hello {{name}}</h1><p>Your claim {{claimId}} is paid.</p>'
        }, authHeaders);
        console.log('   SUCCESS!');

        // 7. Create a Claim (Existing workflow)
        const claimPayload = {
            claimId: `CLM-SANITY-${randomNum}`,
            customer: {
                firstName: 'Sanity',
                email: userPayload.email,
                phone: '1234567890'
            },
            insurance: {
                id: insuranceContractId,
                insuranceId: `INS-${randomNum}`,
                policyTitle: 'Auto Shield Plus',
                sumAssured: 500000
            },
            incident: {
                date: new Date(),
                reason: 'Auto Fender Bender',
                claimAmount: 12000
            }
        };

        console.log(`7. Creating Claim...`);
        const claimRes = await axios.post(`${API_URL}/claims`, claimPayload, authHeaders);
        const claimId = claimRes.data._id;
        console.log('   SUCCESS! Claim created. ID:', claimId);

        // 8. Add Part assessment
        console.log(`8. Adding Damage Item...`);
        const partPayload = {
            part: {
                partName: 'Side Mirror',
                partCode: 'SM-001',
                unitPrice: 2000,
                quantity: 1,
                labourCost: 500,
                paintCost: 300,
                gst: { rate: 18 }
            }
        };
        const partRes = await axios.post(`${API_URL}/claims/${claimId}/parts`, partPayload, authHeaders);
        console.log('   SUCCESS! Net Payable:', partRes.data.surveyorAssessment.grandTotal.netPayable);

        // 9. Generate Report
        console.log(`9. Generating Report...`);
        const reportRes = await axios.post(`${API_URL}/claims/${claimId}/report`, {}, authHeaders);
        console.log('   SUCCESS! Report URL:', reportRes.data.reportUrl);

        console.log('--- ALL SANITY CHECKS PASSED SUCCESSFULLY ---');

    } catch (error) {
        console.error('!!! SANITY CHECK FAILED !!!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
        process.exit(1);
    }
};

testFlow();

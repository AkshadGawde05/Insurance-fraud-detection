const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const testFlow = async () => {
    try {
        console.log('--- STARTING TEST FLOW ---');

        // 1. Register a new user (Customer)
        const randomNum = Math.floor(Math.random() * 10000);
        const userPayload = {
            firstName: 'Test',
            lastName: 'User',
            email: `testuser${randomNum}@example.com`,
            password: 'password123',
            type: 'customer'
        };

        console.log(`1. Registering user: ${userPayload.email}...`);
        const registerRes = await axios.post(`${API_URL}/users`, userPayload);
        const token = registerRes.data.token;
        console.log('   SUCCESS! User ID:', registerRes.data._id);

        // 2. Login (Optional, since we got token, but good to test)
        console.log(`2. Logging in...`);
        const loginRes = await axios.post(`${API_URL}/users/login`, {
            email: userPayload.email,
            password: userPayload.password
        });
        console.log('   SUCCESS! Token received.');

        const authHeaders = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 3. Create a Claim
        const claimPayload = {
            claimId: `CLM-TEST-${randomNum}`,
            customer: {
                firstName: 'Test',
                email: userPayload.email,
                phone: '1234567890'
            },
            insurance: {
                id: new String(loginRes.data._id), // Just using user ID as dummy ID
                insuranceId: 'INS-001',
                policyTitle: 'Test Policy',
                sumAssured: 500000
            },
            incident: {
                date: new Date(),
                reason: 'Accident',
                claimAmount: 15000
            }
        };

        console.log(`3. Creating Claim...`);
        const claimRes = await axios.post(`${API_URL}/claims`, claimPayload, authHeaders);
        const claimId = claimRes.data._id;
        console.log('   SUCCESS! Claim created. ID:', claimId);

        // 4. Get Claims
        console.log(`4. Fetching Claims...`);
        const getClaimsRes = await axios.get(`${API_URL}/claims`, authHeaders);
        console.log(`   SUCCESS! Found ${getClaimsRes.data.length} claims.`);

        // 5. Update Status
        console.log(`5. Updating Claim Status...`);
        const updateRes = await axios.put(`${API_URL}/claims/${claimId}/status`, {
            status: 'documents_submitted',
            notes: 'Docs uploaded via test script'
        }, authHeaders);
        console.log('   SUCCESS! New Status:', updateRes.data.currentStatus);

        // 6. Add Part (Assessment)
        console.log(`6. Adding Part (Bumper)...`);
        const partPayload = {
            part: {
                partName: 'Front Bumper',
                partCode: 'BMP-001',
                unitPrice: 5000,
                quantity: 1,
                labourCost: 1000,
                paintCost: 2000,
                gst: { rate: 28 }
            }
        };
        const partRes = await axios.post(`${API_URL}/claims/${claimId}/parts`, partPayload, authHeaders);
        console.log('   SUCCESS! Part Added. Net Payable:', partRes.data.surveyorAssessment.grandTotal.netPayable);

        // 7. Generate Report
        console.log(`7. Generating PDF Report...`);
        const reportRes = await axios.post(`${API_URL}/claims/${claimId}/report`, {}, authHeaders);
        console.log('   SUCCESS! Report Generated:', reportRes.data.reportUrl);

        console.log('--- TEST FLOW COMPLETED SUCCESSFULLY ---');

    } catch (error) {
        console.error('!!! TEST FAILED !!!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error(error.message);
        }
    }
};

testFlow();

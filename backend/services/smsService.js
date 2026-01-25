const axios = require('axios');

class SMSService {
    constructor() {
        this.authKey = process.env.SMSCOUNTRY_AUTHKEY;
        this.authToken = process.env.SMSCOUNTRY_AUTHTOKEN;
        this.senderId = process.env.SMSCOUNTRY_SENDERID || 'SFTYFT';

        if (this.authKey && this.authToken) {
            const auth = Buffer.from(`${this.authKey}:${this.authToken}`).toString('base64');
            this.headers = {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/json'
            };
        }
    }

    async sendSMS({ to, text }) {
        if (!this.authKey) {
            console.log('Skipping SMS (No Auth Key):', text);
            return;
        }

        // Normalize number (SMSCountry expects 91XXXXXXXXXX)
        let number = to.replace(/\D/g, ''); // Remove non-digits
        if (number.length === 10) number = '91' + number;

        const data = {
            "Text": text,
            "Number": number,
            "SenderId": this.senderId,
            "TemplateId": "", // Add if strict template required
            "Is_Unicode": false
        };

        try {
            const response = await axios.post(
                `https://restapi.smscountry.com/v0.1/Accounts/${this.authKey}/SMSes`,
                data,
                { headers: this.headers }
            );

            if (response.data.Success) {
                console.log(`SMS Sent to ${number}: ${response.data.MessageUUID}`);
                return true;
            } else {
                console.error('SMS Failed:', response.data);
                return false;
            }
        } catch (error) {
            console.error('SMS Error:', error.message);
            return false;
        }
    }

    async sendClaimCreatedSMS(user, claim) {
        const text = `Dear ${user.firstName}, Your claim ${claim.claimId} has been created. Status: ${claim.currentStatus}. Regards, SafetyFirst`;
        return this.sendSMS({ to: user.phone || '919876543210', text });
    }
}

module.exports = new SMSService();

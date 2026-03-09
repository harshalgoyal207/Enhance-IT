const axios = require('axios');

async function test() {
    try {
        console.log("Registering a user...");
        const regRes = await axios.post('http://localhost:5000/api/auth/register', {
            name: "Test User",
            email: "test" + Math.random() + "@test.com",
            password: "password123"
        });
        const token = regRes.data.token;
        console.log("Token:", token);

        console.log("Fetching /auth/me...");
        const meRes = await axios.get('http://localhost:5000/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Me Response:", meRes.data);

        console.log("Fetching /images/history...");
        const histRes = await axios.get('http://localhost:5000/api/images/history', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("History Response (Initial):", histRes.data);

        console.log("Creating dummy image history...");
        const imgModelRes = await axios.post('http://localhost:5000/api/images/enhance', {
            images: ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="],
            filenames: ["test_persist.png"]
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Enhance Response:", imgModelRes.data.success);

        console.log("Fetching /images/history again...");
        const histRes2 = await axios.get('http://localhost:5000/api/images/history', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("History Response (Updated):", histRes2.data.data.length);
    } catch (e) {
        if (e.response) {
            console.error("TEST ERROR (Response Status):", e.response.status);
            console.error("TEST ERROR (Response Data):", e.response.data);
        } else {
            console.error("TEST ERROR (Message):", e.message);
        }
    }
}
test();

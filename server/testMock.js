const mockStore = require('./utils/mockStore');
const bcrypt = require('bcryptjs');

async function test() {
    try {
        console.log('Testing Mock Store...');
        const user = await mockStore.User.create({
            name: 'Test',
            email: 'test@example.com',
            password: 'hashedpassword'
        });
        console.log('Created user:', user);

        const found = await mockStore.User.findOne({ email: 'test@example.com' });
        console.log('Found user:', found);

        if (found && found._id === user._id) {
            console.log('✅ Mock Store Test Passed');
        } else {
            console.log('❌ Mock Store Test Failed');
        }
    } catch (error) {
        console.error('Mock Test Error:', error);
    }
}

test();

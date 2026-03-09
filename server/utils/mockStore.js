const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'mock_database.json');

// Initialize data from file
let dbData = { User: [], Image: [] };
try {
    if (fs.existsSync(DB_FILE)) {
        dbData = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
} catch (e) {
    console.error("Error reading mock_database.json. Starting fresh.");
}

const saveData = () => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf8');
    } catch (e) {
        console.error("Error writing mock_database.json.");
    }
};

class MockModel {
    constructor(name) {
        this.name = name;
        if (!dbData[this.name]) dbData[this.name] = [];
    }

    get data() {
        return dbData[this.name];
    }

    set data(val) {
        dbData[this.name] = val;
    }

    async find(query = {}) {
        let results = this.data.filter(item => {
            for (let key in query) {
                if (item[key] !== query[key]) return false;
            }
            return true;
        });

        results.sort = (sortQuery) => {
            const key = Object.keys(sortQuery)[0];
            const direction = sortQuery[key];
            return [...results].sort((a, b) => {
                if (direction === -1) return new Date(b[key]).getTime() - new Date(a[key]).getTime();
                return new Date(a[key]).getTime() - new Date(b[key]).getTime();
            });
        };
        return results;
    }

    async findOne(query = {}) {
        const results = this.data.filter(item => {
            for (let key in query) {
                if (item[key] !== query[key]) return false;
            }
            return true;
        });
        const doc = results[0] || null;
        return doc ? this._wrap(doc) : null;
    }

    async findById(id) {
        if (!id) return null;
        const idStr = id.toString();
        const doc = this.data.find(item => item._id === idStr);
        return doc ? this._wrap(doc) : null;
    }

    _wrap(doc) {
        return {
            ...doc,
            id: doc._id,
            save: async () => {
                const index = this.data.findIndex(item => item._id === doc._id);
                if (index !== -1) {
                    this.data[index] = { ...doc };
                    saveData();
                }
                return doc;
            },
            deleteOne: async () => {
                this.data = this.data.filter(item => item._id !== doc._id);
                saveData();
                return { deletedCount: 1 };
            },
            select: function () { return this; },
            userId: { toString: () => doc.userId ? doc.userId.toString() : '' }
        };
    }

    async create(doc) {
        const newDoc = {
            _id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            ...doc
        };
        this.data.push(newDoc);
        saveData();
        return this._wrap(newDoc);
    }

    select(fields) {
        return this;
    }
}

const mockStore = {
    User: new MockModel('User'),
    Image: new MockModel('Image'),
};

module.exports = mockStore;

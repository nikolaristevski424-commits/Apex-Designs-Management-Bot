const { Schema, model } = require('mongoose')

const orderlog = new Schema({
    order_id: {
        type: String,
        required: true,
    },
    paid: {
        type: String,
        required: true,
    },

});

module.exports = model('orderlog', orderlog);
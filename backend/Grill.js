const mongoose = require('mongoose');

const grillSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    image: { type: String, required: true },
    title: { type: String, default: "My Grill" },
    description: { type: String, default: "" },
    
    // --- Noile campuri pentru mici ---
    mici: { 
        type: Number, 
        default: 0 
    },
    miciGivers: [{ 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    }] // Lista celor care au dat deja mici

}, { timestamps: true });

module.exports = mongoose.model('Grill', grillSchema);

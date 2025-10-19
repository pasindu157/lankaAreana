import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true
        },
        
        equipment: {
            item: {
                type: String,
                required: true
            },
            serialNo: {
                type: String,
                required: true
            },
            price: {
                type: Number,
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1
            },
            image: {
                type: String,
                default: ''
            }
        },

        customer: {
            name: {
                type: String,
                required: true
            },
            email: {
                type: String,
                required: true
            },
            phone: {
                type: String,
                required: true
            },
            address: {
                street: {
                    type: String,
                    required: true
                },
                city: {
                    type: String,
                    required: true
                },
                postalCode: {
                    type: String,
                    required: true
                },
                country: {
                    type: String,
                    required: true,
                    default: 'Sri Lanka'
                }
            }
        },

        payment: {
            method: {
                type: String,
                required: true,
                enum: ['credit_card', 'debit_card', 'bank_transfer', 'cash_on_delivery']
            },
            status: {
                type: String,
                required: true,
                enum: ['pending', 'completed', 'failed', 'refunded'],
                default: 'pending'
            },
            transactionId: {
                type: String,
                default: ''
            },
            amount: {
                type: Number,
                required: true
            },
            currency: {
                type: String,
                default: 'LKR'
            }
        },

        orderStatus: {
            type: String,
            required: true,
            enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
            default: 'pending'
        },

        totalAmount: {
            type: Number,
            required: true
        },

        notes: {
            type: String,
            default: ''
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        createdAt: {
            type: Date,
            default: Date.now
        },

        updatedAt: {
            type: Date,
            default: Date.now
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
)

// Update the updatedAt field before saving
orderSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

export default mongoose.model('order', orderSchema);

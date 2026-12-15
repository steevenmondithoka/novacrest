import mongoose from 'mongoose'
export default mongoose.model('ActivityLog', new mongoose.Schema({ admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }, action: String, entity: String, entityId: String, meta: Object, ip: String }, { timestamps: true }))

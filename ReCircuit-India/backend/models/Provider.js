const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    documentType: {
      type: String,
      enum: [
        "identity_proof",
        "business_registration",
        "cpcb_certificate",
        "spcb_authorization",
        "other",
      ],
      required: true,
    },

    documentNumber: {
      type: String,
      trim: true,
      default: "",
    },

    documentUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const providerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    providerType: {
      type: String,
      enum: ["collector", "recycler"],
      required: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    serviceablePincodes: {
      type: [String],
      default: [],
    },

    documents: {
      type: [documentSchema],
      default: [],
    },

    cpcbRegistrationNumber: {
      type: String,
      trim: true,
      default: "",
    },

    spcbAuthorizationNumber: {
      type: String,
      trim: true,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Provider = mongoose.model("Provider", providerSchema);

module.exports = Provider;

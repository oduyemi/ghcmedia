"use strict";
exports.__esModule = true;
var mongoose_1 = require("mongoose");
    | "GIMBAL";
var assessmentTemplateCriterionSchema = new mongoose_1.Schema({
    criterionId: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: [
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Criterion ID must be a valid lowercase slug.",
        ]
    },
    label: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000,
        "default": null
    },
    required: {
        type: Boolean,
        "default": true
    },
    sortOrder: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: "Sort order must be an integer."
        }
    }
}, {
    _id: false
});
var assessmentTemplateSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },
    description: {
        type: String,
        trim: true,
        maxlength: 2000,
        "default": null
    },
    kind: {
        type: String,
        "enum": [
            "CAMERA_TECHNICAL",
            "MONTHLY_PERFORMANCE",
        ],
        required: true
    },
    frequency: {
        type: String,
        "enum": ["PER_SERVICE", "MONTHLY"],
        required: true
    },
    cameraPositions: {
        type: [
            {
                type: String,
                "enum": [
                    "MASTER_CAM_1",
                    "MASTER_CAM_2",
                    "ROVE_CAM",
                    "CRANE_CAM",
                ]
            },
        ],
        "default": undefined
    },
    version: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Template version must be an integer."
        }
    },
    status: {
        type: String,
        "enum": ["DRAFT", "ACTIVE", "ARCHIVED"],
        "default": "DRAFT",
        required: true
    },
    criteria: {
        type: [assessmentTemplateCriterionSchema],
        required: true,
        validate: {
            validator: function (criteria) {
                return Array.isArray(criteria) && criteria.length > 0;
            },
            message: "An assessment template must have at least one criterion."
        }
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    updatedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        "default": null
    },
    activatedAt: {
        type: Date,
        "default": null
    },
    archivedAt: {
        type: Date,
        "default": null
    }
}, {
    timestamps: true
});
// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------
assessmentTemplateSchema.pre("validate", function (next) {
    var _a;
    var template = this;
    // Ensure criterion IDs are unique.
    var criterionIds = template.criteria.map(function (criterion) { return criterion.criterionId; });
    if (new Set(criterionIds).size !== criterionIds.length) {
        return next(new Error("Criterion IDs must be unique within an assessment template."));
    }
    // Ensure sort orders are unique.
    var sortOrders = template.criteria.map(function (criterion) { return criterion.sortOrder; });
    if (new Set(sortOrders).size !== sortOrders.length) {
        return next(new Error("Criterion sort orders must be unique within an assessment template."));
    }
    // Camera technical assessment templates must specify their camera positions.
    if (template.kind === "CAMERA_TECHNICAL") {
        if (template.frequency !== "PER_SERVICE") {
            return next(new Error("Camera technical templates must use PER_SERVICE frequency."));
        }
        if (!template.cameraPositions ||
            template.cameraPositions.length === 0) {
            return next(new Error("Camera technical templates must specify at least one camera position."));
        }
        if (new Set(template.cameraPositions).size !==
            template.cameraPositions.length) {
            return next(new Error("Camera positions must not contain duplicates."));
        }
    }
    // Monthly performance templates are not tied to camera positions.
    if (template.kind === "MONTHLY_PERFORMANCE") {
        if (template.frequency !== "MONTHLY") {
            return next(new Error("Monthly performance templates must use MONTHLY frequency."));
        }
        if ((_a = template.cameraPositions) === null || _a === void 0 ? void 0 : _a.length) {
            return next(new Error("Monthly performance templates cannot be assigned to camera positions."));
        }
    }
    // An active template must have an activation timestamp.
    if (template.status === "ACTIVE" && !template.activatedAt) {
        return next(new Error("Active assessment templates must have an activation date."));
    }
    // Archived templates must have an archive timestamp.
    if (template.status === "ARCHIVED" && !template.archivedAt) {
        return next(new Error("Archived assessment templates must have an archive date."));
    }
    // An archived template cannot remain active.
    if (template.status !== "ARCHIVED" && template.archivedAt) {
        return next(new Error("Only archived templates can have an archive date."));
    }
    next();
});
// -----------------------------------------------------------------------------
// Indexes
// -----------------------------------------------------------------------------
// Each template version must be uniquely identifiable.
assessmentTemplateSchema.index({ name: 1, version: 1 }, { unique: true });
// Efficiently retrieve active templates by assessment kind.
assessmentTemplateSchema.index({
    kind: 1,
    status: 1
});
// Efficiently retrieve templates applicable to a camera position.
assessmentTemplateSchema.index({
    kind: 1,
    cameraPositions: 1,
    status: 1
});
var AssessmentTemplate = mongoose_1["default"].models.AssessmentTemplate ||
    mongoose_1["default"].model("AssessmentTemplate", assessmentTemplateSchema);
exports["default"] = AssessmentTemplate;

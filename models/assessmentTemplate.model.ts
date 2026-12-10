import mongoose, { Document, Schema, Types } from "mongoose";


export type AssessmentKind =
  | "CAMERA_TECHNICAL"
  | "MONTHLY_PERFORMANCE";

export type AssessmentFrequency =
  | "PER_SERVICE"
  | "MONTHLY";

export type AssessmentTemplateStatus =
  | "DRAFT"
  | "ACTIVE"
  | "ARCHIVED";

export type CameraPosition =
  | "MASTER_CAM_1"
  | "MASTER_CAM_2"
  | "ROVE_CAM"
  | "CRANE_CAM"
  | "GIMBAL";

export interface IAssessmentTemplateCriterion {
  criterionId: string;
  label: string;
  description?: string | null;
  required: boolean;
  sortOrder: number;
}


export interface IAssessmentTemplate extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string | null;

  kind: AssessmentKind;
  frequency: AssessmentFrequency;

  /**
   * Camera positions to which this template applies.
   * Required for CAMERA_TECHNICAL templates.
   * Not applicable to MONTHLY_PERFORMANCE templates.
   */
  cameraPositions?: CameraPosition[];

  version: number;
  status: AssessmentTemplateStatus;

  /**
   * Criteria are versioned with the template.
   * Assessment records should snapshot these criteria
   * when an assessment is created.
   */
  criteria: IAssessmentTemplateCriterion[];

  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId | null;

  activatedAt?: Date | null;
  archivedAt?: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

const assessmentTemplateCriterionSchema =
  new Schema<IAssessmentTemplateCriterion>(
    {
      criterionId: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: [
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          "Criterion ID must be a valid lowercase slug.",
        ],
      },

      label: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120,
      },

      description: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: null,
      },

      required: {
        type: Boolean,
        default: true,
      },

      sortOrder: {
        type: Number,
        required: true,
        min: 0,
        validate: {
          validator: Number.isInteger,
          message: "Sort order must be an integer.",
        },
      },
    },
    {
      _id: false,
    }
  );

const assessmentTemplateSchema =
  new Schema<IAssessmentTemplate>(
    {
      name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },

      description: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: null,
      },

      kind: {
        type: String,
        enum: [
          "CAMERA_TECHNICAL",
          "MONTHLY_PERFORMANCE",
        ],
        required: true,
      },

      frequency: {
        type: String,
        enum: ["PER_SERVICE", "MONTHLY"],
        required: true,
      },

      cameraPositions: {
        type: [
          {
            type: String,
            enum: [
              "MASTER_CAM_1",
              "MASTER_CAM_2",
              "ROVE_CAM",
              "CRANE_CAM",
            ],
          },
        ],
        default: undefined,
      },

      version: {
        type: Number,
        required: true,
        min: 1,
        validate: {
          validator: Number.isInteger,
          message: "Template version must be an integer.",
        },
      },

      status: {
        type: String,
        enum: ["DRAFT", "ACTIVE", "ARCHIVED"],
        default: "DRAFT",
        required: true,
      },

      criteria: {
        type: [assessmentTemplateCriterionSchema],
        required: true,
        validate: {
          validator: (criteria: IAssessmentTemplateCriterion[]) =>
            Array.isArray(criteria) && criteria.length > 0,
          message: "An assessment template must have at least one criterion.",
        },
      },

      createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      updatedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      activatedAt: {
        type: Date,
        default: null,
      },

      archivedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );


// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------

assessmentTemplateSchema.pre("validate", function () {
  const template = this;

  // Ensure criterion IDs are unique.
  const criterionIds = template.criteria.map(
    (criterion) => criterion.criterionId
  );

  if (new Set(criterionIds).size !== criterionIds.length) {
    throw new Error(
      "Criterion IDs must be unique within an assessment template."
    );
  }

  // Ensure sort orders are unique.
  const sortOrders = template.criteria.map(
    (criterion) => criterion.sortOrder
  );

  if (new Set(sortOrders).size !== sortOrders.length) {
    throw new Error(
      "Criterion sort orders must be unique within an assessment template."
    );
  }

  // Camera technical assessment templates must specify their camera positions.
  if (template.kind === "CAMERA_TECHNICAL") {
    if (template.frequency !== "PER_SERVICE") {
      throw new Error(
        "Camera technical templates must use PER_SERVICE frequency."
      );
    }

    if (
      !template.cameraPositions ||
      template.cameraPositions.length === 0
    ) {
      throw new Error(
        "Camera technical templates must specify at least one camera position."
      );
    }

    if (
      new Set(template.cameraPositions).size !==
      template.cameraPositions.length
    ) {
      throw new Error(
        "Camera positions must not contain duplicates."
      );
    }
  }

  // Monthly performance templates are not tied to camera positions.
  if (template.kind === "MONTHLY_PERFORMANCE") {
    if (template.frequency !== "MONTHLY") {
      throw new Error(
        "Monthly performance templates must use MONTHLY frequency."
      );
    }

    if (template.cameraPositions?.length) {
      throw new Error(
        "Monthly performance templates cannot be assigned to camera positions."
      );
    }
  }

  // An active template must have an activation timestamp.
  if (template.status === "ACTIVE" && !template.activatedAt) {
    throw new Error(
      "Active assessment templates must have an activation date."
    );
  }

  // Archived templates must have an archive timestamp.
  if (template.status === "ARCHIVED" && !template.archivedAt) {
    throw new Error(
      "Archived assessment templates must have an archive date."
    );
  }

  // An archived template cannot remain active.
  if (template.status !== "ARCHIVED" && template.archivedAt) {
    throw new Error(
      "Only archived templates can have an archive date."
    );
  }
});

assessmentTemplateSchema.index(
  { name: 1, version: 1 },
  { unique: true }
);

assessmentTemplateSchema.index({
  kind: 1,
  status: 1,
});

assessmentTemplateSchema.index({
  kind: 1,
  cameraPositions: 1,
  status: 1,
});

console.log("[AssessmentTemplate] Model file loaded");


const AssessmentTemplate =
  mongoose.models.AssessmentTemplate ||
  mongoose.model<IAssessmentTemplate>(
    "AssessmentTemplate",
    assessmentTemplateSchema
  );


console.log(
  "[AssessmentTemplate] Registered:",
  Boolean(mongoose.models.AssessmentTemplate)
);

export default AssessmentTemplate;

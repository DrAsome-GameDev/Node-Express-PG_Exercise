import { body, validationResult } from "express-validator";

//validation for task entry
export const taskEntryValidation = [
    body("title")
        .trim()
        .notEmpty().withMessage("task name is required"),
    body("due_date")
        .trim()
        .notEmpty().withMessage("Due date is required")
        .bail()
        .isDate({format: "YYYY/MM/DD", strictMode: true})
        .withMessage("Due date must be in YYYY/MM/DD format"),
    body("user_id")
        .optional()
        .isInt({min:1}).withMessage("Must be a valid userID")
];

//validation for task update
export const taskPatchValidation = [
    body("title")
        .optional()
        .trim()
        .notEmpty().withMessage("task name cannot be empty"),
    body("due_date")
        .optional()
        .trim()
        .notEmpty().withMessage("Due date cannot be empty")
        .bail()
        .isDate({format: "YYYY/MM/DD", strictMode: true})
        .withMessage("Due date must be in YYYY/MM/DD format"),
    body("completed")
        .optional()
        .isBoolean().withMessage("Has to be true or false"),
    body("user_id")
        .optional()
        .isInt({min:1}).withMessage("Must be a valid userID")
]

//function check the validation errors
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()})
    }
    next();
}
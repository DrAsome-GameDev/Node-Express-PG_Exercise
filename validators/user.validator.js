import { body, validationResult } from "express-validator";

//validation for user entry
export const userEntryValidation = [
    body("name")
        .trim()
        .notEmpty().withMessage("name is required"),
    body("email")
        .trim()
        .notEmpty().withMessage("email is required")
        .bail()
        .isEmail().withMessage("email must be a valid address")
];

//validation for user update
export const userPatchValidation = [
    body("name")
        .optional()
        .trim()
        .notEmpty().withMessage("name cannot be empty"),
    body("email")
        .optional()
        .trim()
        .notEmpty().withMessage("email cannot be empty")
        .bail()
        .isEmail().withMessage("email must be a valid address")
];

//function check the validation errors
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()})
    }
    next();
}
import mongoose from 'mongoose';

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';
const hasAny = (body, fields) => fields.some((field) => body[field] !== undefined);

const sendValidationError = (res, errors) => {
    return res.status(400).json({
        success: false,
        message: 'Te dhenat nuk jane valide',
        errors
    });
};

const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(String(email));
const validateEnum = (value, allowed) => allowed.includes(value);
const validateObjectId = (value) => mongoose.Types.ObjectId.isValid(value);
const validatePositiveNumber = (value) => Number.isFinite(Number(value)) && Number(value) > 0;
const validateNonNegativeNumber = (value) => Number.isFinite(Number(value)) && Number(value) >= 0;
const validateDate = (value) => !Number.isNaN(Date.parse(value));

export const validateObjectIdParam = (paramName = 'id') => (req, res, next) => {
    if (!validateObjectId(req.params[paramName])) {
        return sendValidationError(res, [`${paramName} nuk eshte ID valide`]);
    }

    return next();
};

export const validateRegisterUser = (req, res, next) => {
    const errors = [];
    const { name, email, password } = req.body;

    if (isBlank(name)) errors.push('Emri eshte i detyrueshem');
    if (isBlank(email) || !validateEmail(email)) errors.push('Email nuk eshte valid');
    if (isBlank(password) || String(password).length < 6) errors.push('Password duhet te kete se paku 6 karaktere');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateLoginUser = (req, res, next) => {
    const errors = [];
    const { email, password } = req.body;

    if (isBlank(email) || !validateEmail(email)) errors.push('Email nuk eshte valid');
    if (isBlank(password)) errors.push('Password eshte i detyrueshem');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateProfile = (req, res, next) => {
    const errors = [];
    const { name, email, password } = req.body;

    if (!hasAny(req.body, ['name', 'email', 'password'])) {
        errors.push('Dergo te pakten nje fushe per perditesim');
    }
    if (name !== undefined && isBlank(name)) errors.push('Emri nuk mund te jete bosh');
    if (email !== undefined && (isBlank(email) || !validateEmail(email))) errors.push('Email nuk eshte valid');
    if (password !== undefined && (isBlank(password) || String(password).length < 6)) {
        errors.push('Password duhet te kete se paku 6 karaktere');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateCreateAccount = (req, res, next) => {
    const errors = [];
    const { name, type, balance } = req.body;

    if (isBlank(name)) errors.push('Emri i llogarise eshte i detyrueshem');
    if (type !== undefined && !validateEnum(type, ['cash', 'bank', 'credit_card', 'checking', 'other'])) {
        errors.push('Tipi i llogarise nuk eshte valid');
    }
    if (balance !== undefined && !validateNonNegativeNumber(balance)) {
        errors.push('Balanca duhet te jete numer jo negativ');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateAccount = (req, res, next) => {
    const errors = [];
    const { name, type, balance } = req.body;

    if (!hasAny(req.body, ['name', 'type', 'balance'])) errors.push('Dergo te pakten nje fushe per perditesim');
    if (name !== undefined && isBlank(name)) errors.push('Emri i llogarise nuk mund te jete bosh');
    if (type !== undefined && !validateEnum(type, ['cash', 'bank', 'credit_card', 'checking', 'other'])) {
        errors.push('Tipi i llogarise nuk eshte valid');
    }
    if (balance !== undefined && !validateNonNegativeNumber(balance)) {
        errors.push('Balanca duhet te jete numer jo negativ');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateCreateCategory = (req, res, next) => {
    const errors = [];
    const { name, type } = req.body;

    if (isBlank(name)) errors.push('Emri i kategorise eshte i detyrueshem');
    if (!validateEnum(type, ['income', 'expense'])) errors.push('Tipi i kategorise duhet te jete income ose expense');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateCategory = (req, res, next) => {
    const errors = [];
    const { name, type } = req.body;

    if (!hasAny(req.body, ['name', 'type', 'color'])) errors.push('Dergo te pakten nje fushe per perditesim');
    if (name !== undefined && isBlank(name)) errors.push('Emri i kategorise nuk mund te jete bosh');
    if (type !== undefined && !validateEnum(type, ['income', 'expense'])) {
        errors.push('Tipi i kategorise duhet te jete income ose expense');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateCreateTransaction = (req, res, next) => {
    const errors = [];
    const { account, category, amount, type, date } = req.body;

    if (!validateObjectId(account)) errors.push('Llogaria duhet te jete ID valide');
    if (!validateObjectId(category)) errors.push('Kategoria duhet te jete ID valide');
    if (!validatePositiveNumber(amount)) errors.push('Shuma duhet te jete numer pozitiv');
    if (!validateEnum(type, ['income', 'expense'])) errors.push('Tipi i transaksionit duhet te jete income ose expense');
    if (date !== undefined && !validateDate(date)) errors.push('Data nuk eshte valide');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateTransaction = (req, res, next) => {
    const errors = [];
    const { account, category, amount, type, date } = req.body;

    if (!hasAny(req.body, ['account', 'category', 'amount', 'type', 'description', 'date'])) {
        errors.push('Dergo te pakten nje fushe per perditesim');
    }
    if (account !== undefined && !validateObjectId(account)) errors.push('Llogaria duhet te jete ID valide');
    if (category !== undefined && !validateObjectId(category)) errors.push('Kategoria duhet te jete ID valide');
    if (amount !== undefined && !validatePositiveNumber(amount)) errors.push('Shuma duhet te jete numer pozitiv');
    if (type !== undefined && !validateEnum(type, ['income', 'expense'])) {
        errors.push('Tipi i transaksionit duhet te jete income ose expense');
    }
    if (date !== undefined && !validateDate(date)) errors.push('Data nuk eshte valide');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateCreateBudget = (req, res, next) => {
    const errors = [];
    const { category, amount, startDate, endDate } = req.body;

    if (!validateObjectId(category)) errors.push('Kategoria duhet te jete ID valide');
    if (!validatePositiveNumber(amount)) errors.push('Shuma e buxhetit duhet te jete numer pozitiv');
    if (!validateDate(startDate)) errors.push('Data e fillimit nuk eshte valide');
    if (!validateDate(endDate)) errors.push('Data e mbarimit nuk eshte valide');
    if (validateDate(startDate) && validateDate(endDate) && new Date(endDate) < new Date(startDate)) {
        errors.push('Data e mbarimit duhet te jete pas dates se fillimit');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateBudget = (req, res, next) => {
    const errors = [];
    const { category, amount, startDate, endDate } = req.body;

    if (!hasAny(req.body, ['category', 'amount', 'startDate', 'endDate'])) {
        errors.push('Dergo te pakten nje fushe per perditesim');
    }
    if (category !== undefined && !validateObjectId(category)) errors.push('Kategoria duhet te jete ID valide');
    if (amount !== undefined && !validatePositiveNumber(amount)) errors.push('Shuma e buxhetit duhet te jete numer pozitiv');
    if (startDate !== undefined && !validateDate(startDate)) errors.push('Data e fillimit nuk eshte valide');
    if (endDate !== undefined && !validateDate(endDate)) errors.push('Data e mbarimit nuk eshte valide');
    if (validateDate(startDate) && validateDate(endDate) && new Date(endDate) < new Date(startDate)) {
        errors.push('Data e mbarimit duhet te jete pas dates se fillimit');
    }

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateCreateSavingGoal = (req, res, next) => {
    const errors = [];
    const { name, targetAmount, currentAmount, dueDate } = req.body;

    if (isBlank(name)) errors.push('Emri i objektivit eshte i detyrueshem');
    if (!validatePositiveNumber(targetAmount)) errors.push('Shuma target duhet te jete numer pozitiv');
    if (currentAmount !== undefined && !validateNonNegativeNumber(currentAmount)) {
        errors.push('Shuma aktuale duhet te jete numer jo negativ');
    }
    if (dueDate !== undefined && !validateDate(dueDate)) errors.push('Data e objektivit nuk eshte valide');

    return errors.length ? sendValidationError(res, errors) : next();
};

export const validateUpdateSavingGoal = (req, res, next) => {
    const errors = [];
    const { name, targetAmount, currentAmount, dueDate } = req.body;

    if (!hasAny(req.body, ['name', 'targetAmount', 'currentAmount', 'dueDate'])) {
        errors.push('Dergo te pakten nje fushe per perditesim');
    }
    if (name !== undefined && isBlank(name)) errors.push('Emri i objektivit nuk mund te jete bosh');
    if (targetAmount !== undefined && !validatePositiveNumber(targetAmount)) {
        errors.push('Shuma target duhet te jete numer pozitiv');
    }
    if (currentAmount !== undefined && !validateNonNegativeNumber(currentAmount)) {
        errors.push('Shuma aktuale duhet te jete numer jo negativ');
    }
    if (dueDate !== undefined && !validateDate(dueDate)) errors.push('Data e objektivit nuk eshte valide');

    return errors.length ? sendValidationError(res, errors) : next();
};

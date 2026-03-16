import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inBody, inPk, inRowPk, inKeyName }) => {
    return await postDefaultFuncFromDal({ inBody, inPk, inRowPk, inKeyName });
};

export {
    postDefaultFunc
};
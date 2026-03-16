import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inRowIndex, inKeyName, inRequestBody }) => {
    return await postDefaultFuncFromDal({ inRowIndex, inKeyName, inRequestBody });
};

export {
    postDefaultFunc
};
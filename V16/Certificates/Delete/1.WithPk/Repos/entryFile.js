import {
    postDefaultFunc as postDefaultFuncFromDal,
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inKey }) => {
    return await postDefaultFuncFromDal({ inKey });
};

export {
    postDefaultFunc
};
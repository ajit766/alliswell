import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inBody, inPk }) => {
    return await postDefaultFuncFromDal({ inBody, inPk });
};

export {
    postDefaultFunc
};
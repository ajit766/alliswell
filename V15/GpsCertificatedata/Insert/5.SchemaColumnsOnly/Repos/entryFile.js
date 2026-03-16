import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({}) => {
    let LocalFromDal = await postDefaultFuncFromDal({});

    return LocalFromDal;
};

export {
    postDefaultFunc
};
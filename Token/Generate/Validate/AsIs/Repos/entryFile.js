import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({LocalCoumnSecret}) => {
    let LocalFromDal = await postDefaultFuncFromDal({LocalCoumnSecret});

    return LocalFromDal;
};

export {
    postDefaultFunc
};
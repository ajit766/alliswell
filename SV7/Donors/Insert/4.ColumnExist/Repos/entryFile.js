import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({LocalCoumnDonorName,LocalCoumnDonorMobile}) => {
    let LocalFromDal = await postDefaultFuncFromDal({LocalCoumnDonorName,LocalCoumnDonorMobile});

    return LocalFromDal;
};

export {
    postDefaultFunc
};
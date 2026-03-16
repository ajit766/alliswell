import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readMaxRow } from '../../../../../db.js';

const StartFunc = async () => {
    return await readMaxRow(ParamsJson.TableName);
};

export { StartFunc };

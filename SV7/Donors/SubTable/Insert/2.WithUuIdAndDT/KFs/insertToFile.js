import ParamsJson from '../../../../CommonFuncs/params.json' with {type: 'json'};
import { subTableInsertWithUuIdAndDT } from '../../../../../../db.js';

const StartFunc = async ({ inRowIndex, inKeyName, inRequestBody }) => {
    return await subTableInsertWithUuIdAndDT(ParamsJson.TableName, inRowIndex, inKeyName, inRequestBody);
};

export { StartFunc };

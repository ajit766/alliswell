import ParamsJson from '../../../../CommonFuncs/params.json' with {type: 'json'};
import { subTableInsert } from '../../../../../../db.js';

const StartFunc = async ({ inRowIndex, inKeyName, inRequestBody }) => {
    return await subTableInsert(ParamsJson.TableName, inRowIndex, inKeyName, inRequestBody);
};

export { StartFunc };

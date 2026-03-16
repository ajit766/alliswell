import ParamsJson from '../../../../CommonFuncs/params.json' with {type: 'json'};
import { subTableRead } from '../../../../../../db.js';

const StartFunc = async ({ inRowIndex, inKeyName }) => {
    return await subTableRead(ParamsJson.TableName, inRowIndex, inKeyName);
};

export { StartFunc };

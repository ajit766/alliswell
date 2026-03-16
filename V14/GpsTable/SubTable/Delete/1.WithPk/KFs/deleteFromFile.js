import ParamsJson from '../../../../CommonFuncs/params.json' with {type: 'json'};
import { subTableDelete } from '../../../../../../db.js';

const StartFunc = async ({ inKey, inRowPk, inKeyName }) => {
    return await subTableDelete(ParamsJson.TableName, inRowPk, inKeyName, inKey);
};

export { StartFunc };

import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { filterRows } from '../../../../../db.js';

const StartFunc = async ({ inKey, inValue }) => {
    return await filterRows(ParamsJson.TableName, inKey, inValue);
};

export { StartFunc };

import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readKeyCount } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await readKeyCount(ParamsJson.TableName, inColumnName);
};

export { StartFunc };

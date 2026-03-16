import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readByPk } from '../../../../../db.js';

const StartFunc = async ({ inId }) => {
    return await readByPk(ParamsJson.TableName, inId);
};

export { StartFunc };

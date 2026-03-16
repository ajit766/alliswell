import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertReturnPk } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertReturnPk(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };

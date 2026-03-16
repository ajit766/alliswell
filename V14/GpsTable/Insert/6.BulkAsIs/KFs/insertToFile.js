import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertBulk } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertBulk(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };

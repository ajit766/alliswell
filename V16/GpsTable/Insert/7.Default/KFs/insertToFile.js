import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertWithDefaults } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertWithDefaults(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };

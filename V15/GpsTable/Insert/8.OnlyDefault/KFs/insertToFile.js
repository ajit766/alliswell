import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertOnlyDefaults } from '../../../../../db.js';

const StartFunc = async () => {
    return await insertOnlyDefaults(ParamsJson.TableName);
};

export { StartFunc };

import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readAll } from '../../../../../db.js';

const StartFunc = async () => {
    return await readAll(ParamsJson.TableName);
};

export { StartFunc };

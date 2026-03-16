import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { deleteByPk } from '../../../../../db.js';

const StartFunc = async ({ inKey }) => {
    return await deleteByPk(ParamsJson.TableName, inKey);
};

export { StartFunc };

/**
 * donorsFull.js — Full CRUD API for the Donors and GpsTable collections.
 *
 * This router factory is mounted at two paths in app.js:
 *   /V14 — public (unauthenticated) access
 *   /SV7 — authenticated access (JWT middleware is applied in app.js before this router)
 *
 * Tables exposed:
 *   Donors   — DonorName, DonorMobile
 *   GpsTable — DateTime, TreeName, Latitude, Longitude, UserName, pk
 *
 * Available operations (both tables):
 *   Read (7 variants), Insert (6 variants incl. BulkAsIs),
 *   Delete, Alter, ReadSchema, GroupBy, AggregateFunctions, SubTable, Filter
 *
 * NOTE: The Maps and GPS "Show" frontend pages currently call older API versions
 * (/V3, /V4, /V12, /V13) that no longer exist. Only the GPS "Create" page calls
 * a valid endpoint: POST /V14/GpsTable/Insert/AsIs. This should be investigated
 * and those frontend pages updated to use /V14 or /V15.
 */

import express from 'express';
import { createHandlers } from './shared/tableControllers.js';
import donorsConfig from './config/donors.json' with { type: 'json' };
import gpsTableConfig from './config/gpsTable.json' with { type: 'json' };

/**
 * Mounts the full operation set onto a sub-router for a given table.
 * Used for both Donors and GpsTable since they share the same operation profile.
 *
 * @param {express.Router} subRouter - The router to mount routes onto
 * @param {string} tableName         - MongoDB collection name
 * @param {object} config            - Table config (Columns, ColumnsWithSchema)
 */
function mountAllOperations(subRouter, tableName, config) {
    const h = createHandlers(tableName, config);

    // Read
    subRouter.get('/Read/AsIs',                          h.readAll);
    subRouter.get('/Read/RowDataWithPk/:id',             h.readByPk);
    subRouter.post('/Read/SelColsAsArray',               h.readColumnsAsArray);
    subRouter.post('/Read/SelColumns',                   h.readColumns);
    subRouter.get('/Read/SingleColumn/:ColumnName',      h.readSingleColumn);
    subRouter.get('/Read/SetSingleColumn/:ColumnName',   h.readSetSingleColumn);
    subRouter.get('/Read/KeyCount/:ColumnName',          h.readKeyCount);

    // Insert (6 variants — BulkAsIs included; Default/OnlyDefault/PkReturn not in this profile)
    subRouter.post('/Insert/AsIs',              h.insertAsIs);
    subRouter.post('/Insert/AsIsNoPk',          h.insertNoPk);
    subRouter.post('/Insert/AsIsAndTS',         h.insertWithTimestamp);
    subRouter.post('/Insert/ColumnExist',       h.insertColumnExist);
    subRouter.post('/Insert/SchemaColumnsOnly', h.insertSchemaOnly);
    subRouter.post('/Insert/BulkAsIs',          h.insertBulk);

    // Delete
    subRouter.delete('/Delete/WithPk/:pk', h.deleteByPk);

    // Alter
    subRouter.post('/Alter/WithPk/:pk',        h.alterByPk);
    subRouter.post('/Alter/ColumnsWithPk/:pk', h.alterByPk);

    // ReadSchema
    subRouter.get('/ReadSchema/AsIs',        h.readSchemaFull);
    subRouter.get('/ReadSchema/Both',        h.readSchemaBoth);
    subRouter.get('/ReadSchema/FieldsOnly',  h.readSchemaFieldsOnly);
    subRouter.get('/ReadSchema/TitlesOnly',  h.readSchemaTitlesOnly);

    // GroupBy
    subRouter.get('/GroupBy/SingleColumn/:ColumnName',     h.groupBySingleColumn);
    subRouter.get('/GroupBy/SingleColLength/:ColumnName',  h.groupBySingleColLength);
    subRouter.get('/GroupBy/SetSingleColumn/:ColumnName',  h.groupBySetSingleColumn);
    subRouter.post('/GroupBy/Sum',                         h.groupBySum);

    // AggregateFunctions
    subRouter.get('/AggregateFunctions/Count',              h.aggregateCount);
    subRouter.get('/AggregateFunctions/Sum/:columnName',    h.aggregateSum);
    subRouter.get('/AggregateFunctions/Max/:columnName',    h.aggregateMax);
    subRouter.get('/AggregateFunctions/Min/:columnName',    h.aggregateMin);
    subRouter.get('/AggregateFunctions/Average/:columnName',h.aggregateAverage);

    // SubTable (embedded array CRUD)
    subRouter.get('/SubTable/Read/AsIs/:RowIndex/:KeyName',              h.subTableRead);
    subRouter.post('/SubTable/Insert/AsIs/:RowIndex/:KeyName',           h.subTableInsert);
    subRouter.post('/SubTable/Insert/WithUuIdAndDT/:RowIndex/:KeyName',  h.subTableInsertWithUuidAndDt);
    subRouter.delete('/SubTable/Delete/WithPk/:RowPk/:KeyName/:Key',     h.subTableDelete);
    subRouter.post('/SubTable/Alter/WithPk/:RowPk/:KeyName/:inPk',       h.subTableAlter);

    // Filter
    subRouter.get('/Filter/RowFilter/:inKey/:inValue', h.filterRows);
}

/**
 * Creates a new router instance with Donors and GpsTable routes mounted.
 * Called once for /V14 (public) and once for /SV7 (authenticated) in app.js.
 *
 * @returns {express.Router}
 */
export function createRouter() {
    const router = express.Router();

    const donorsRouter = express.Router();
    mountAllOperations(donorsRouter, donorsConfig.TableName, donorsConfig);
    router.use('/Donors', donorsRouter);

    const gpsTableRouter = express.Router();
    mountAllOperations(gpsTableRouter, gpsTableConfig.TableName, gpsTableConfig);
    router.use('/GpsTable', gpsTableRouter);

    return router;
}

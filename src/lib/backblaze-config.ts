
/**
 * @fileOverview Institutional Backblaze B2 Config
 * Replicating the required B2 initialization protocol for the GIFsGC grid.
 */

import B2 from "backblaze-b2";

const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID!,
  applicationKey: process.env.B2_APPLICATION_KEY!,
});

export default b2;

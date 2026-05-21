
/**
 * @fileOverview Institutional Backblaze B2 Native Config
 */

import B2 from "backblaze-b2";

const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID || "667d8e117039",
  applicationKey: process.env.B2_APPLICATION_KEY || "005d9d6beca2ae83bc0582564f72074a37f6620245",
});

export default b2;

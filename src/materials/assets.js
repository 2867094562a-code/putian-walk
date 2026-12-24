import brick from './old-brick-n.webp';
import granite from './granite-n.webp';
import cedar from './cedar-n.webp';
import tile from './clay-tile-n.webp';
import templeRoof from './temple-grey-tile-n.webp';
import rock from './weathered-rock-n.webp';

import {registerSurfaceAssets} from './surfaces.js';
registerSurfaceAssets({brick,granite,wood:cedar,redTile:tile,greyTile:tile,templeRoof,rock});

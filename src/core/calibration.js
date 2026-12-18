import { vestibuleMask } from '../rooms/vestibule/vestibulePlan.js'
import { courtMask } from '../rooms/northCourt/northCourt.js'
import { italianMask } from '../rooms/italian/italian.js'
import { bridge172 } from '../rooms/lower/lower.js'
import { breteuilMask } from '../rooms/breteuil/breteuilPlan.js'
import { rothschildMask } from '../rooms/rothschild/rothschildPlan.js'
import { piranesiMask } from '../rooms/piranesi/piranesiPlan.js'
import { abondantMask } from '../rooms/abondant/abondantPlan.js'
import { lineCabinetOpenings } from '../rooms/cabinet/cabinetGallery.js'
import { calibrateApollo } from '../rooms/apollo/apollo.js'
import { partitionMask } from '../rooms/lebrun/lebrun.js'
import { findRoom } from './palace.js'
import { passageMask } from '../rooms/susa-region/susiana.js'
export function calibrate(floor, raster) {
  if (floor === -1) bridge172(raster)
  if (floor === 0) courtMask(raster)
  if (floor === 0) passageMask(raster, findRoom(233, 0).index, findRoom(232, 0).index)
  if (floor === 2) partitionMask(raster, findRoom(914).index)
  if (floor === 1) {
    vestibuleMask(raster, findRoom(650, 1).index)
    italianMask(raster, findRoom(717).index, findRoom(718).index)
    calibrateApollo(floor, raster)
    lineCabinetOpenings(raster)
    breteuilMask(raster, findRoom(618, 1).index)
    rothschildMask(raster, findRoom(617, 1).index)
    piranesiMask(raster, findRoom(616, 1).index)
    abondantMask(raster, findRoom(615, 1).index)
  }
}

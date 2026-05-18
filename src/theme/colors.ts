/** Files Imports */
import { palette } from './palette';

const colors = {
  /**
   * The palette is available to use, but prefer using the name.
   */
  palette,
  /**
   * The main tinting color.
   */
  primary: palette.darkPinkColor,
  /**
   * The secondary tinting color.
   */
  secondary: palette.azureRadianceColor,
  /**
   * The tertiary tinting color.
   */
  tertiary: palette.mineShaftColor,
  /**
   * The light tertiary  tinting color.
   */
  tertiaryLight: palette.quickLightSilverColor,

  /**
   * A subtle color used for borders and lines.
   */
  line: palette.offWhiteColor,

  /**
   * Error messages and icons.
   */
  error: palette.buyStarsRed,

  /**
   * The green theme tinting color.
   */
  buyStarsGreen: palette.forestGreenColor,

  /**
   * The default color of text in many components.
   */
  text: palette.whiteColor,

  
  liveGreenColor: palette.liveGreenColor,
};

export const AppColors = colors;

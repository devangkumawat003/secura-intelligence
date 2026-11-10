import type { Theme } from "@razorpay/blade/components";

declare module "styled-components" {
  // Blade's theme is the styled-components theme across the app.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}

"use client";

import { Alert, Box, Button, Card, CardBody, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { BrandLogo } from "@/shared/ui/brand-logo";

export function SignInView({
  error,
  next,
  action,
}: {
  error: string | null;
  next: string;
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      padding="spacing.6"
    >
      <Box width="100%" maxWidth="400px">
        <Card padding="spacing.7" elevation="midRaised">
          <CardBody>
            <h1 style={{ margin: 0 }}>
              <BrandLogo size="large" asLink={false} />
            </h1>
            <Box marginTop="spacing.2" marginBottom="spacing.7">
              <Text color="surface.text.gray.muted">Sign in with your company Google account.</Text>
            </Box>
            {error && (
              <Box marginBottom="spacing.5">
                <Alert color="negative" emphasis="subtle" description={error} isDismissible={false} />
              </Box>
            )}
            <form action={action}>
              <input type="hidden" name="next" value={next} />
              <Button type="submit" icon={ACTION_ICONS.signIn} isFullWidth>
                Sign in with Google
              </Button>
            </form>
          </CardBody>
        </Card>
      </Box>
    </Box>
  );
}

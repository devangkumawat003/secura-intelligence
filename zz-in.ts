import { loadEnv, serviceClient } from "./scripts/seed/lib";
(async () => {
  const { buildInput } = await import("./src/modules/extraction/server/ai-text/generate");
  const i = await buildInput(serviceClient(loadEnv()) as never, process.argv[2] as never, process.argv[3]!);
  console.log(i?.user);
})();

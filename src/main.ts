import { login, signOut, signUp, transfer } from "./bankApi";
import { setConsent, startSignals } from "./signals";

startSignals();

const output = document.querySelector<HTMLPreElement>("#output")!;
const transferForm = document.querySelector<HTMLFormElement>("#transfer")!;
const consentBanner = document.querySelector<HTMLDivElement>("#consent")!;
let token: string | null = null;

function show(result: { status: number; body: unknown }): void {
  output.textContent = `${result.status}\n${JSON.stringify(result.body, null, 2)}`;
}

function fields(event: SubmitEvent): Record<string, string> {
  event.preventDefault();
  const data = new FormData(event.target as HTMLFormElement);
  const values: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (value !== "") {
      values[key] = String(value);
    }
  }
  return values;
}

function answerConsent(granted: boolean): void {
  setConsent(granted);
  consentBanner.hidden = true;
}

document.querySelector("#accept")!.addEventListener("click", () => answerConsent(true));
document.querySelector("#decline")!.addEventListener("click", () => answerConsent(false));

document.querySelector<HTMLFormElement>("#signup")!.addEventListener("submit", async (event) => {
  const values = fields(event);
  show(
    await signUp({
      fullName: values.fullName,
      username: values.username,
      password: values.password,
      birthDate: values.birthDate,
      nationality: values.nationality,
    }),
  );
});

document.querySelector<HTMLFormElement>("#login")!.addEventListener("submit", async (event) => {
  const values = fields(event);
  const result = await login(values.username, values.password);
  show(result);
  if (result.status === 200) {
    token = result.body.token;
    transferForm.hidden = false;
  }
});

transferForm.addEventListener("submit", async (event) => {
  const values = fields(event);
  show(
    await transfer(token!, {
      toIban: values.toIban,
      toName: values.toName,
      amount: Number(values.amount),
      currency: values.currency,
    }),
  );
});

document.querySelector("#signout")!.addEventListener("click", async () => {
  await signOut(token!);
  token = null;
  transferForm.hidden = true;
  output.textContent = "Signed out.";
});

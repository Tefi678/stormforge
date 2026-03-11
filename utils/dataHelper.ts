export function randomEmail() {
  return `user_${Date.now()}@test.com`;
}

export function randomUsername() {
  // Stormforge suele tener límite de caracteres en username — máx 12 chars
  return `usr${Date.now().toString().slice(-8)}`;
}

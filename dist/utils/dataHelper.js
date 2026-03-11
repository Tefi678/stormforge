"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomEmail = randomEmail;
exports.randomUsername = randomUsername;
function randomEmail() {
    return `user_${Date.now()}@test.com`;
}
function randomUsername() {
    // Stormforge suele tener límite de caracteres en username — máx 12 chars
    return `usr${Date.now().toString().slice(-8)}`;
}

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FigmaModule = void 0;
const common_1 = require("@nestjs/common");
const figma_service_1 = require("./figma.service");
const figma_controller_1 = require("./figma.controller");
let FigmaModule = class FigmaModule {
};
exports.FigmaModule = FigmaModule;
exports.FigmaModule = FigmaModule = __decorate([
    (0, common_1.Module)({
        controllers: [figma_controller_1.FigmaController],
        providers: [figma_service_1.FigmaService],
        exports: [figma_service_1.FigmaService],
    })
], FigmaModule);
//# sourceMappingURL=figma.module.js.map
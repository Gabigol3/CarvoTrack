"use server";

import { getFurnacesAction } from "./furnaces";
import { getLotsAction } from "./lots";
import { getSensorsAction } from "./sensors";
import { getOrdersAction } from "./orders";
import { getOrCreateDefaultUnit } from "./unit";
import type { Furnace } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Sensor } from "@/types/sensor";
import type { Order } from "@/types/order";

export interface InitialDataResponse {
  furnaces: Furnace[];
  lots: Lot[];
  sensors: Sensor[];
  orders: Order[];
  defaultUnit?: {
    id: string;
    name: string;
    code: string;
  };
}

export async function loadInitialDataAction(): Promise<InitialDataResponse> {
  try {
    const [unitRes, furnaces, lots, sensors, orders] = await Promise.all([
      getOrCreateDefaultUnit(),
      getFurnacesAction(),
      getLotsAction(),
      getSensorsAction(),
      getOrdersAction(),
    ]);

    return {
      furnaces,
      lots,
      sensors,
      orders,
      defaultUnit: unitRes.unit,
    };
  } catch (error) {
    console.error("Erro ao sincronizar dados iniciais do PostgreSQL:", error);
    return {
      furnaces: [],
      lots: [],
      sensors: [],
      orders: [],
    };
  }
}

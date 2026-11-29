import type { Property, RoomType, RoomTypeId } from "@/lib/types";

export const property: Property = {
  name: "Haveli Rang Homestay",
  city: "Jaipur",
  state: "Rajasthan",
  starLevel: 3,
  address: "12 Gangapole, Amer Road, Jaipur, Rajasthan 302002",
  totalRooms: 12,
  roomTypes: [
    {
      id: "deluxe",
      name: "Deluxe Room",
      shortName: "Deluxe",
      rooms: 6,
      baseRate: 3200,
      floor: 2400,
      ceiling: 6500,
      maxGuests: 2,
    },
    {
      id: "heritage",
      name: "Heritage Suite",
      shortName: "Heritage Suite",
      rooms: 4,
      baseRate: 5500,
      floor: 4200,
      ceiling: 9500,
      maxGuests: 3,
    },
    {
      id: "family",
      name: "Family Room",
      shortName: "Family Room",
      rooms: 2,
      baseRate: 4200,
      floor: 3000,
      ceiling: 7500,
      maxGuests: 4,
    },
  ],
  plan: {
    name: "Pilot",
    trialDaysLeft: 62,
  },
};

export const roomTypes: RoomType[] = property.roomTypes;

export function getRoomType(id: RoomTypeId): RoomType {
  const roomType = property.roomTypes.find((room) => room.id === id);
  if (!roomType) throw new Error(`Unknown room type: ${id}`);
  return roomType;
}

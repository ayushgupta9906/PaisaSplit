import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Group } from '../../types';

interface GroupsState {
    groups: Group[];
    selectedGroup: Group | null;
    isLoading: boolean;
    error: string | null;
}

const initialState: GroupsState = {
    groups: [],
    selectedGroup: null,
    isLoading: false,
    error: null,
};

const groupsSlice = createSlice({
    name: 'groups',
    initialState,
    reducers: {
        setGroups: (state, action: PayloadAction<Group[]>) => {
            state.groups = action.payload;
        },
        addGroup: (state, action: PayloadAction<Group>) => {
            state.groups.push(action.payload);
        },
        updateGroup: (state, action: PayloadAction<Group>) => {
            const index = state.groups.findIndex(g => g.id === action.payload.id);
            if (index !== -1) {
                state.groups[index] = action.payload;
            }
        },
        deleteGroup: (state, action: PayloadAction<string>) => {
            state.groups = state.groups.filter(g => g.id !== action.payload);
        },
        selectGroup: (state, action: PayloadAction<Group>) => {
            state.selectedGroup = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
    },
});

export const { setGroups, addGroup, updateGroup, deleteGroup, selectGroup, setLoading, setError } = groupsSlice.actions;
export default groupsSlice.reducer;

# Quick Guide to Replace groups.tsx

Since the file is large, here's what needs to be changed:

## Step 1: Replace the import at the top
Change line 1 from:
```tsx
import { IconSymbol } from '@/components/ui/icon-symbol';
```
To:
```tsx
import { MaterialIcons } from '@expo/vector-icons';
```

## Step 2: Add members array field
After line 33 (where `const [groupName, setGroupName] = useState('');` is), add:
```tsx
const [groupMembers, setGroupMembers] = useState<string[]>([]);
const [newMemberName, setNewMemberName] = useState('');
```

## Step 3: Update the group form to include members input in the modal
## Step 4: Add dropdown for selecting members when adding contributions

Or you can delete the entire `app/(tabs)/groups.tsx` file and I'll create a new one from scratch.

Would you like me to:
1. Give you detailed line-by-line instructions
2. Create a backup and you delete the old file so I can create new one

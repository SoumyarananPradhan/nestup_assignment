from .models import Dependency

def check_circular_dependency(predecessor_id, successor_id):
    """
    Returns True if adding this dependency creates a cycle.
    """
    if predecessor_id == successor_id:
        return True 
    
    visited = set()
    stack = [successor_id]

    while stack:
        current_node_id = stack.pop()
        
        if current_node_id == predecessor_id:
            return True # Cycle detected
            
        if current_node_id not in visited:
            visited.add(current_node_id)
            downstream_deps = Dependency.objects.filter(predecessor_id=current_node_id)
            for dep in downstream_deps:
                stack.append(dep.successor_id)
                
    return False
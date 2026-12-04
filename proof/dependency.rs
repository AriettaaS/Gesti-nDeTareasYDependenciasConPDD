use vstd::prelude::*;

verus! {

const PATH_FUEL: u32 = 8;
type Adjacency = [[bool; 8]; 8];

pub struct AddResult {
    pub accepted: bool,
    pub edges: Adjacency,
}

spec fn path_spec(edges: Adjacency, from: u32, to: u32, fuel: int) -> bool
    decreases fuel
{
    if from == to {
        true
    } else if fuel <= 0 {
        false
    } else {
        exists |next: u32|
            next < 8
                && edges[from as int][next as int]
                && path_spec(edges, next, to, fuel - 1)
    }
}

fn has_path(edges: Adjacency, from: u32, to: u32, fuel: u32) -> (found: bool)
    requires
        from < 8,
        to < 8,
        fuel <= PATH_FUEL,
    ensures
        found == path_spec(edges, from, to, fuel as int),
    decreases fuel,
{
    if from == to {
        true
    } else if fuel > 0 {
        let mut next: u32 = 0;
        let mut found = false;
        while next < 8
            invariant
                next <= 8,
                from < 8,
                to < 8,
                fuel > 0,
                fuel <= PATH_FUEL,
                found == exists |candidate: u32|
                    candidate < next
                        && edges[from as int][candidate as int]
                        && path_spec(edges, candidate, to, fuel as int - 1),
            decreases 8 - next,
        {
            if edges[from as usize][next as usize] {
                assert(fuel > 0);
                let suffix = has_path(edges, next, to, fuel - 1);
                if suffix {
                    found = true;
                }
            }
            next = next + 1;
        }
        found
    } else {
        false
    }
}

fn add_dependency(
    edges: Adjacency,
    task: u32,
    prerequisite: u32,
) -> (result: AddResult)
    requires
        task < 8,
        prerequisite < 8,
    ensures
        result.accepted
            == (!edges[task as int][prerequisite as int]
                && !path_spec(edges, prerequisite, task, PATH_FUEL as int)),
        result.accepted ==> result.edges[task as int][prerequisite as int],
        !result.accepted ==> result.edges == edges,
{
    let already_exists = edges[task as usize][prerequisite as usize];
    let creates_cycle = has_path(edges, prerequisite, task, PATH_FUEL);
    let accepted = !already_exists && !creates_cycle;

    let mut updated = edges;
    if accepted {
        updated[task as usize][prerequisite as usize] = true;
    }

    AddResult {
        accepted,
        edges: updated,
    }
}

fn main() {
}

}
